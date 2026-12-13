<template>
    <div class="contacts">
    <h1>Contact the goobers, who made this website</h1>
    <p class="contact-person">Mark ➤ markjohan@ut.ee</p>
    <p class="contact-person">Markos ➤ markos.mottus.asson@ut.ee</p>
    <p class="contact-person">Jonathan ➤ jonathan.hein@ut.ee</p>

    </div>
</template>

<script>
export default {
    name: 'ContactsView'
};
</script>

<style scoped>
.contacts {
    text-align: center;
    margin: 40px auto;
    padding: 30px;
    max-width: 420px;
    background-color: #ddd;
    border-radius: 12px;
}
.contact-person {
    background-color: rgba(0, 109, 91, 0.35);
    border: 1px solid rgba(0, 109, 91, 0.3);
    border-radius: 15px;
    padding: 12px;
    margin: 10px 0;
}
</style>