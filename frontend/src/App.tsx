import { ConnectButton } from "@mysten/dapp-kit";
import { Box, Container, Flex, Heading, Tabs } from "@radix-ui/themes";
import { AdminPage } from "./AdminPage";
import { UserPage } from "./UserPage";

function App() {
  return (
    <>
      <Flex
        position="sticky"
        px="4"
        py="2"
        justify="between"
        style={{
          borderBottom: "1px solid var(--gray-a2)",
        }}
      >
        <Box>
          <Heading>Weather Oracle dApp</Heading>
        </Box>

        <Box>
          <ConnectButton />
        </Box>
      </Flex>
      <Container>
        <Container
          mt="5"
          pt="2"
          px="4"
          style={{ background: "var(--gray-a2)", minHeight: 500 }}
        >
          <Tabs.Root defaultValue="user">
            <Tabs.List>
              <Tabs.Trigger value="user">User View</Tabs.Trigger>
              <Tabs.Trigger value="admin">Admin Panel</Tabs.Trigger>
            </Tabs.List>

            <Box pt="3">
              <Tabs.Content value="user">
                <UserPage />
              </Tabs.Content>

              <Tabs.Content value="admin">
                <AdminPage />
              </Tabs.Content>
            </Box>
          </Tabs.Root>
        </Container>
      </Container>
    </>
  );
}

export default App;
